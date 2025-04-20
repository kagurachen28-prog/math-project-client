import React, { useState, useEffect } from 'react';
import { Card, Button, Radio, Space, Tag, Image, Typography, Divider, Tabs } from 'antd';
import { renderFormula } from './FormulaUtils';

const { Title, Text } = Typography;

const ProblemDetailDrawer = ({ problem, onClose }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [renderedContent, setRenderedContent] = useState({
    statement: '',
    options: {},
    solution: '',
    solutionZh: '',
    solutionEn: '',
    answer: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const renderContent = async () => {
      setLoading(true);
      
      try {
        if (!problem || !problem.content) {
          console.error('Problem or problem content is missing');
          setLoading(false);
          return;
        }
        
        const content = problem.content;
        const result = {
          statement: '',
          options: {},
          solution: '',
          solutionZh: '',
          solutionEn: '',
          answer: content.answer || ''
        };
        
        // Render statement with LaTeX formulas
        if (content.statement) {
          result.statement = await renderFormula(content.statement);
        }
        
        // Render options if multiple choice
        if (content.options && typeof content.options === 'object') {
          const renderedOptions = {};
          for (const [key, value] of Object.entries(content.options)) {
            renderedOptions[key] = await renderFormula(value);
          }
          result.options = renderedOptions;
        }
        
        // Render solution if available
        if (content.solution) {
          result.solution = await renderFormula(content.solution);
        }
        
        // 渲染中英文解析
        if (content.evaluation?.solution) {
          // 基本解析
          if (content.evaluation.solution.text_analysis) {
            result.solution = await renderFormula(content.evaluation.solution.text_analysis);
          }
          
          // 中文解析
          if (content.evaluation.solution.text_analysis_zh) {
            result.solutionZh = await renderFormula(content.evaluation.solution.text_analysis_zh);
          } else if (content.evaluation.solution.text_analysis && /[\u4e00-\u9fff]/.test(content.evaluation.solution.text_analysis)) {
            // 如果主解析是中文，也设置为中文解析
            result.solutionZh = result.solution;
          }
          
          // 英文解析
          if (content.evaluation.solution.text_analysis_en) {
            result.solutionEn = await renderFormula(content.evaluation.solution.text_analysis_en);
          } else if (content.evaluation.solution.text_analysis && !/[\u4e00-\u9fff]/.test(content.evaluation.solution.text_analysis)) {
            // 如果主解析是英文，也设置为英文解析
            result.solutionEn = result.solution;
          }
        }
        
        setRenderedContent(result);
      } catch (error) {
        console.error('Error rendering problem content:', error);
      } finally {
        setLoading(false);
      }
    };

    renderContent();
  }, [problem]);

  const handleSubmit = () => {
    if (!selectedOption) return;
    
    setIsSubmitted(true);
    const correctAnswer = problem.content?.answer?.toString().toLowerCase() || '';
    setIsCorrect(selectedOption.toLowerCase() === correctAnswer);
  };

  const getDifficultyColor = (difficulty) => {
    if (!difficulty) return '#52c41a';
    
    // Predefined colors based on difficulty level (1-5 scale)
    const colors = [
      '#52c41a', // 1.00
      '#73d13d', // 2.00
      '#95de64', // 3.00
      '#ffa940', // 4.00
      '#ff4d4f'  // 5.00
    ];
    
    // Calculate index (0-4) based on difficulty (1-5)
    const index = Math.min(Math.max(0, Math.floor(difficulty) - 1), 4);
    return colors[index];
  };

  const hasBilingualSolution = renderedContent.solutionZh && renderedContent.solutionEn;

  return (
    <Card
      title={
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>题目详情</span>
          {problem.difficulty && (
            <Tag color={getDifficultyColor(problem.difficulty)}>
              难度: {problem.difficulty.toFixed(1)}
            </Tag>
          )}
        </div>
      }
      extra={
        <Button type="link" onClick={onClose}>
          关闭
        </Button>
      }
      loading={loading}
    >
      {problem.knowledge_tags && problem.knowledge_tags.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          {problem.knowledge_tags.map(tag => (
            <Tag key={tag} color="blue" style={{ marginRight: 4 }}>
              {tag}
            </Tag>
          ))}
        </div>
      )}

      <div style={{ marginBottom: 24 }}>
        <div 
          className="problem-statement"
          dangerouslySetInnerHTML={{ __html: renderedContent.statement }} 
        />
      </div>

      {Object.keys(renderedContent.options).length > 0 && (
        <>
          <Divider orientation="left">选项</Divider>
          <Radio.Group
            style={{ width: '100%' }}
            onChange={(e) => setSelectedOption(e.target.value)}
            value={selectedOption}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              {Object.entries(renderedContent.options).map(([key, value]) => (
                <Radio key={key} value={key} style={{ marginBottom: 8 }}>
                  <Text strong>{key}:</Text> <span dangerouslySetInnerHTML={{ __html: value }} />
                </Radio>
              ))}
            </Space>
          </Radio.Group>
        </>
      )}

      <div style={{ marginTop: 24, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {Object.keys(renderedContent.options).length > 0 && (
          <Button
            type="primary"
            disabled={!selectedOption || loading}
            onClick={handleSubmit}
          >
            提交答案
          </Button>
        )}

        {(renderedContent.solution || hasBilingualSolution) && (
          <Button 
            type={showSolution ? "default" : "dashed"}
            onClick={() => setShowSolution(!showSolution)}
          >
            {showSolution ? "隐藏解答" : "查看解答"}
          </Button>
        )}

        {isSubmitted && (
          <Tag color={isCorrect ? 'success' : 'error'}>
            {isCorrect ? '正确' : '错误'}
          </Tag>
        )}
      </div>

      {showSolution && (
        <div style={{ marginTop: 24 }}>
          <Divider orientation="left">解答</Divider>
          
          {hasBilingualSolution ? (
            <Tabs
              defaultActiveKey="zh"
              items={[
                {
                  key: 'zh',
                  label: '中文解析',
                  children: (
                    <div 
                      className="problem-solution"
                      dangerouslySetInnerHTML={{ __html: renderedContent.solutionZh }} 
                    />
                  ),
                },
                {
                  key: 'en',
                  label: 'English Solution',
                  children: (
                    <div 
                      className="problem-solution"
                      dangerouslySetInnerHTML={{ __html: renderedContent.solutionEn }} 
                    />
                  ),
                },
              ]}
            />
          ) : (
            <div 
              className="problem-solution"
              dangerouslySetInnerHTML={{ __html: renderedContent.solution }} 
            />
          )}
        </div>
      )}
    </Card>
  );
};

export default ProblemDetailDrawer;
