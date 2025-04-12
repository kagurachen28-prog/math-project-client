import React, { useState, useEffect } from 'react';
import { Card, Button, Radio, Space, Tag, Image, message } from 'antd';
import { renderProblemContent } from './ProblemRenderer';

const ProblemDetailDrawer = ({ problem, onClose }) => {
  const [selectedOption, setSelectedOption] = useState(null);
  const [renderedContent, setRenderedContent] = useState({
    question: '',
    options: {},
    optionPages: {},
    images: []
  });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const renderAllContent = async () => {
      setLoading(true);
      const cleanupUrls = [];
      
      const { question, options, images } = await renderProblemContent(problem);
      images.forEach(img => cleanupUrls.push(img.url));
      setRenderedContent({ question, options, images });
      setLoading(false);
      
      return () => {
        cleanupUrls.forEach(url => URL.revokeObjectURL(url));
      };
    };

    renderAllContent();
  }, [problem]);

  const handleSubmit = () => {
    setIsSubmitted(true);
    setIsCorrect(selectedOption.toLowerCase() === problem.answer.toString().toLowerCase());
  };

  return (
    <Card
      title={`题目 ${problem.problem_index}`}
      extra={
        <Button type="link" onClick={onClose}>
          关闭
        </Button>
      }
      loading={loading}
    >
      <div dangerouslySetInnerHTML={{ __html: renderedContent.question }} />

      {renderedContent.images.map((img) => (
        <Image 
          key={img.key}
          src={img.url}
          style={{ marginTop: 16 }}
          alt={`Problem ${img.key.replace('_', ' ')}`}
        />
      ))}

      <Radio.Group
        style={{ marginTop: 24, width: '100%' }}
        onChange={(e) => setSelectedOption(e.target.value)}
        value={selectedOption}
      >
        <Space direction="vertical">
          {Object.entries(renderedContent.options).map(([key, value]) => (
            <Radio key={key} value={key}>
              <div dangerouslySetInnerHTML={{ __html: value }} />
            </Radio>
          ))}
        </Space>
      </Radio.Group>

      <div style={{ marginTop: 24 }}>
        <Button
          type="primary"
          disabled={!selectedOption || loading}
          onClick={handleSubmit}
        >
          提交
        </Button>

        {isSubmitted && (
          <Tag color={isCorrect ? 'success' : 'error'} style={{ marginLeft: 16 }}>
            {isCorrect ? '正确' : '错误'}
          </Tag>
        )}
      </div>
    </Card>
  );
};

export default ProblemDetailDrawer;
