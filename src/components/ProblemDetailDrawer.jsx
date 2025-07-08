import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Radio, Space, Tag, Image, Typography, Divider, Tabs } from 'antd';
import { renderFormula } from './FormulaUtils';
import BaseDrawer from './common/BaseDrawer';
import { useI18n } from '../i18n';

const { Title, Text } = Typography;

const ProblemDetailDrawer = ({ problem, onClose, open = false }) => {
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
  const { locale } = useI18n();
  const startTimeRef = useRef(null);

  // 解析不同结构的题目，提取内容
  const extractProblemText = (obj) => {
    if (!obj) return '';
    
    if (typeof obj === 'string') return obj;
    
    if (obj.content) return obj.content;
    if (obj.text) return obj.text;
    
    // 如果是复杂对象，尝试序列化
    try {
      return JSON.stringify(obj);
    } catch (e) {
      console.error('Failed to stringify object', e);
      return 'Failed to extract content';
    }
  };

  useEffect(() => {
    const renderContent = async () => {
      setLoading(true);
      console.log("开始渲染题目内容, problem:", problem);
      
      try {
        if (!problem || !problem.content) {
          console.error('Problem or problem content is missing');
          setLoading(false);
          return;
        }
        
        const content = problem.content;
        console.log("题目content详细结构:", JSON.stringify(content, null, 2));
        
        // 重置状态
        setSelectedOption(null);
        setIsSubmitted(false);
        setIsCorrect(false);
        setShowSolution(false);
        
        // Record start time when problem is opened
        startTimeRef.current = Date.now();
        
        const result = {
          statement: '',
          options: {},
          solution: '',
          solutionZh: '',
          solutionEn: '',
          answer: ''
        };
        
        // ================ 按照problems_schema.json处理题目 ================
        
        // 获取题干 (core.stem.content)
        if (content.core?.stem?.content) {
          result.statement = await renderFormula(content.core.stem.content);
        } 
        // 兼容旧格式
        else if (content.statement) {
          result.statement = await renderFormula(extractProblemText(content.statement));
        } 
        else if (content.core?.stem) {
          result.statement = await renderFormula(extractProblemText(content.core.stem));
        }
        // 兼容新格式: content.problem.description
        else if (content.problem?.description) {
          result.statement = await renderFormula(content.problem.description);
        }
        
        // 获取选项 (标准格式: core.response_components.options)
        if (content.core?.response_components?.options && 
            Array.isArray(content.core.response_components.options)) {
          
          const renderedOptions = {};
          // 将选项数组转换为对象格式 {A: "选项内容", B: "选项内容"}
          for (const option of content.core.response_components.options) {
            if (option.key && option.content) {
              renderedOptions[option.key] = await renderFormula(option.content);
            }
          }
          result.options = renderedOptions;
        }
        // 兼容旧格式: content.options
        else if (content.options && typeof content.options === 'object') {
          const renderedOptions = {};
          for (const [key, value] of Object.entries(content.options)) {
            renderedOptions[key] = await renderFormula(extractProblemText(value));
          }
          result.options = renderedOptions;
        }
        // 兼容其他格式: content.core.options
        else if (content.core?.options && typeof content.core.options === 'object') {
          const renderedOptions = {};
          for (const [key, value] of Object.entries(content.core.options)) {
            renderedOptions[key] = await renderFormula(extractProblemText(value));
          }
          result.options = renderedOptions;
        }
        
        // 获取正确答案 (标准格式: evaluation.ground_truth.options_truth)
        if (content.evaluation?.ground_truth?.options_truth && 
            Array.isArray(content.evaluation.ground_truth.options_truth)) {
          
          // 找出expected为true的选项
          const correctOption = content.evaluation.ground_truth.options_truth.find(
            option => option.expected === true
          );
          
          if (correctOption && correctOption.key) {
            result.answer = correctOption.key;
          }
        }
        // 兼容旧格式
        else if (content.answer) {
          result.answer = content.answer;
        }
        else if (content.core?.answer) {
          result.answer = content.core.answer;
        }
        // 兼容新格式: content.solution.answer
        else if (content.solution?.answer) {
          result.answer = content.solution.answer;
        }
        
        // 获取解析 (标准格式: evaluation.solution.text_analysis)
        if (content.evaluation?.solution) {
          const solution = content.evaluation.solution;
          
          if (solution.text_analysis) {
            result.solution = await renderFormula(solution.text_analysis);
          }
          
          // 处理中英文解析
          if (solution.text_analysis_zh) {
            result.solutionZh = await renderFormula(solution.text_analysis_zh);
          } else if (solution.text_analysis && /[\u4e00-\u9fff]/.test(solution.text_analysis)) {
            // 如果主解析是中文，也设置为中文解析
            result.solutionZh = result.solution;
          }
          
          if (solution.text_analysis_en) {
            result.solutionEn = await renderFormula(solution.text_analysis_en);
          } else if (solution.text_analysis && !/[\u4e00-\u9fff]/.test(solution.text_analysis)) {
            // 如果主解析是英文，也设置为英文解析
            result.solutionEn = result.solution;
          }
        }
        // 兼容旧格式
        else if (content.solution && typeof content.solution === 'string') {
          result.solution = await renderFormula(extractProblemText(content.solution));
        }
        // 兼容新格式: content.solution.explanation
        else if (content.solution?.explanation) {
          result.solution = await renderFormula(content.solution.explanation);
        }
        
        console.log("渲染后的题目内容:", result);
        setRenderedContent(result);
      } catch (error) {
        console.error('Error rendering problem content:', error);
      } finally {
        setLoading(false);
      }
    };

    renderContent();
  }, [problem]);

  const handleSubmit = async () => {
    if (!selectedOption) return;
    
    setIsSubmitted(true);
    
    // 使用渲染内容中的答案（已经在渲染时从不同位置提取）
    const correctAnswer = renderedContent.answer.toString().toLowerCase();
    const isAnswerCorrect = selectedOption.toLowerCase() === correctAnswer;
    setIsCorrect(isAnswerCorrect);
    
    console.log(`提交答案: 选择=${selectedOption}, 正确答案=${correctAnswer}, 结果=${isAnswerCorrect}`);
    
    // Record the problem attempt
    if (problem && problem.id && startTimeRef.current) {
      const timeSpentSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      try {
        const authToken = localStorage.getItem('authToken');
        const response = await fetch('/api/user-progress/problems/attempt', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            problemId: problem.id,
            answer: selectedOption,
            isCorrect: isAnswerCorrect,
            timeSpentSeconds
          })
        });
        
        if (!response.ok) {
          console.error('Failed to record problem attempt');
        }
      } catch (error) {
        console.error('Error recording problem attempt:', error);
      }
    }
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

  // 抽屉标题，包含题目标题和难度
  const drawerTitle = (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
      <span>{locale === 'zh' ? '题目详情' : 'Problem Details'}</span>
      {problem?.difficulty && (
        <Tag color={getDifficultyColor(problem.difficulty)}>
          {locale === 'zh' ? `难度: ${problem.difficulty.toFixed(1)}` : `Difficulty: ${problem.difficulty.toFixed(1)}`}
        </Tag>
      )}
    </div>
  );

  // 额外的底部按钮
  const extraFooter = (
    <>
      {(renderedContent.solution || hasBilingualSolution) && (
        <Button 
          type={showSolution ? "default" : "dashed"}
          onClick={() => setShowSolution(!showSolution)}
        >
          {showSolution 
            ? (locale === 'zh' ? "隐藏解答" : "Hide Solution") 
            : (locale === 'zh' ? "查看解答" : "View Solution")}
        </Button>
      )}
    </>
  );

  // 抽屉内容
  const drawerContent = (
    <>
      {!loading && (
        <>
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

          {Object.keys(renderedContent.options || {}).length > 0 && (
            <>
              <Divider orientation="left">
                {locale === 'zh' ? '选项' : 'Options'}
              </Divider>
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
            {Object.keys(renderedContent.options || {}).length > 0 && (
              <Button
                type="primary"
                disabled={!selectedOption || loading}
                onClick={handleSubmit}
              >
                {locale === 'zh' ? '提交答案' : 'Submit Answer'}
              </Button>
            )}

            {isSubmitted && (
              <Tag color={isCorrect ? 'success' : 'error'}>
                {isCorrect 
                  ? (locale === 'zh' ? '正确' : 'Correct') 
                  : (locale === 'zh' ? '错误' : 'Incorrect')}
              </Tag>
            )}
            
            {/* 对于非选择题，直接提供查看解答按钮 */}
            {(Object.keys(renderedContent.options || {}).length === 0) && 
             (renderedContent.solution || renderedContent.solutionZh || renderedContent.solutionEn) && (
              <Button 
                type={showSolution ? "default" : "primary"}
                onClick={() => setShowSolution(!showSolution)}
              >
                {showSolution 
                  ? (locale === 'zh' ? "隐藏解答" : "Hide Solution") 
                  : (locale === 'zh' ? "查看解答" : "View Solution")}
              </Button>
            )}
          </div>

          {showSolution && (
            <div style={{ marginTop: 24 }}>
              <Divider orientation="left">
                {locale === 'zh' ? '解答' : 'Solution'}
              </Divider>
              
              {hasBilingualSolution ? (
                <Tabs
                  defaultActiveKey="zh"
                  items={[
                    {
                      key: 'zh',
                      label: locale === 'zh' ? '中文解析' : 'Chinese Solution',
                      children: (
                        <div 
                          className="problem-solution"
                          dangerouslySetInnerHTML={{ __html: renderedContent.solutionZh }} 
                        />
                      ),
                    },
                    {
                      key: 'en',
                      label: locale === 'zh' ? '英文解析' : 'English Solution',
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
        </>
      )}
    </>
  );

  return (
    <BaseDrawer
      title={drawerTitle}
      open={open}
      onClose={onClose}
      width={800}
      extraFooter={extraFooter}
      drawerProps={{ loading }}
    >
      {drawerContent}
    </BaseDrawer>
  );
};

export default ProblemDetailDrawer;
