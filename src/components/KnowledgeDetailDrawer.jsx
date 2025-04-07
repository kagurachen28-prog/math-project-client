import React, { useState, useEffect } from 'react';
import { Drawer, Space, Button, Tabs, Card } from 'antd';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';

const KnowledgeDetailDrawer = ({ knowledgePoint: rawKnowledgePoint, onClose }) => {
  const [activeTab, setActiveTab] = useState('en');
  const [exampleActiveTab, setExampleActiveTab] = useState(0);
  const [renderedDescriptions, setRenderedDescriptions] = useState({});
  const [renderedExamples, setRenderedExamples] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  // Parse string props into JSON objects with useMemo
  const knowledgePoint = React.useMemo(() => ({
    ...rawKnowledgePoint,
    detailedDescription: typeof rawKnowledgePoint.detailedDescription === 'string' 
      ? JSON.parse(rawKnowledgePoint.detailedDescription)
      : rawKnowledgePoint.detailedDescription,
    examples: typeof rawKnowledgePoint.examples === 'string'
      ? JSON.parse(rawKnowledgePoint.examples)
      : rawKnowledgePoint.examples
  }), [rawKnowledgePoint.detailedDescription, rawKnowledgePoint.examples]);
  
  useEffect(() => {
    const renderAllContent = async () => {
      setLoading(true);
      
      // Render descriptions
      const newRenderedDescriptions = {};
      if (knowledgePoint.detailedDescription) {
        for (const desc of knowledgePoint.detailedDescription) {
          const rendered = await renderLatex(desc.content);
          newRenderedDescriptions[desc.language] = rendered;
        }
      }
      setRenderedDescriptions(newRenderedDescriptions);

      // Render examples - including question, options and solution
      const newRenderedExamples = {};
      if (knowledgePoint.examples) {
        for (let i = 0; i < knowledgePoint.examples.length; i++) {
          const example = knowledgePoint.examples[i];
          newRenderedExamples[i] = {
            question: await renderLatex(example.question),
            options: {},
            solution: await renderLatex(example.solution)
          };
          // Render each option
          for (const [key, value] of Object.entries(example.options)) {
            newRenderedExamples[i].options[key] = await renderLatex(value);
          }
        }
      }
      setRenderedExamples(newRenderedExamples);

      setLoading(false);
    };

    renderAllContent();
  }, [knowledgePoint]);

  const renderLatex = async (content) => {
    // Skip processing if content doesn't contain LaTeX
    if (!content.includes('$') && !content.includes('\\[') && !content.includes('\\(')) {
      return content;
    }

    try {
      const result = await unified()
        .use(remarkParse)
        .use(remarkMath)
        .use(remarkRehype)
        .use(rehypeKatex, {
          strict: false,
          output: 'mathml',
          trust: true,
          macros: {
            "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
          }
        })
        .use(rehypeStringify)
        .process(content);
      return result.toString();
    } catch (err) {
      console.error('Error rendering LaTeX:', err);
      return content;
    }
  };

  const renderDescription = () => {
    if (loading) return <div>Loading...</div>;
    const description = renderedDescriptions[activeTab] || '';
    return (
      <div style={{ 
        lineHeight: '1.6',
        fontSize: '16px',
        padding: '16px 0'
      }}>
        {description.split('\n').map((paragraph, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: paragraph }} />
        ))}
      </div>
    );
  };

  // Reset selection when example changes
  useEffect(() => {
    setSelectedOption(null);
    setSubmitted(false);
  }, [exampleActiveTab]);

  const renderExamples = () => {
    if (loading || !knowledgePoint.examples?.length) return null;
    const example = knowledgePoint.examples[exampleActiveTab];
    const renderedExample = renderedExamples[exampleActiveTab] || {};

    const handleSubmit = () => {
      setSubmitted(true);
    };

    const handleOptionChange = (e) => {
      setSelectedOption(e.target.value);
      setSubmitted(false);
    };

    return (
      <Card style={{ marginBottom: 16 }}>
        <div dangerouslySetInnerHTML={{ __html: 
          (renderedExample.question !== example.question) 
            ? `<p>${renderedExample.question}</p>` 
            : example.question 
        }} />
        
        <div style={{ margin: '16px 0' }}>
          {Object.entries(example.options).map(([key, value]) => {
            const renderedValue = renderedExample.options?.[key] || value;
            return (
              <div key={key} style={{ marginBottom: 8 }}>
                <input
                  type="radio"
                  id={`option-${key}`}
                  name="example-options"
                  value={key}
                  checked={selectedOption === key}
                  onChange={handleOptionChange}
                />
                <label htmlFor={`option-${key}`} style={{ marginLeft: 8 }}>
                  <span dangerouslySetInnerHTML={{ __html: renderedValue }} />
                </label>
              </div>
            );
          })}
        </div>

        <Button 
          type="primary" 
          onClick={handleSubmit}
          disabled={!selectedOption}
          style={{ marginBottom: 16 }}
        >
          Submit Answer
        </Button>

        {submitted && (
          <div className="solution" style={{ marginTop: 16, padding: 16, background: '#f6f6f6' }}>
            <h4>Solution</h4>
            <div dangerouslySetInnerHTML={{ __html: 
              (renderedExample.solution && renderedExample.solution !== example.solution)
                ? renderedExample.solution
                : example.solution || ''
            }} />
          </div>
        )}
      </Card>
    );
  };

  return (
    <Drawer
      title={knowledgePoint.title}
      placement="right"
      size="large"
      onClose={onClose}
      open={true}
      extra={
        <Space>
          <Button type="primary" onClick={onClose}>关闭</Button>
        </Space>
      }
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'en',
            label: 'English',
          },
          {
            key: 'cn',
            label: '中文',
          },
        ]}
      />
      
      {renderDescription()}
      
      {knowledgePoint.examples?.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h3>Examples</h3>
          <Tabs
            activeKey={String(exampleActiveTab)}
            onChange={(key) => setExampleActiveTab(Number(key))}
            items={knowledgePoint.examples.map((example, index) => ({
              key: String(index),
              label: `Example ${index + 1}`,
            }))}
          />
          {renderExamples()}
        </div>
      )}
    </Drawer>
  );
};

export default KnowledgeDetailDrawer;
